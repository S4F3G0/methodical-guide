"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireUser, getSessionUser } from "@/lib/auth";
import { testPayloadSchema, testAnswersSchema } from "@/lib/validation";
import type { QuestionType as PrismaQuestionType } from "@prisma/client";

export type ActionResult = { error?: string } | null;

export type QuestionKind =
  | "SINGLE"
  | "MULTIPLE"
  | "MATCHING"
  | "ORDERING"
  | "TEXT";

// ---------- Admin: tests ----------

export async function createTestAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const chapterId = String(formData.get("chapterId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!chapterId) return { error: "Не указана глава" };
  if (!title) return { error: "Введите название теста" };
  const maxOrder = await prisma.test.aggregate({
    where: { chapterId },
    _max: { order: true },
  });
  const test = await prisma.test.create({
    data: {
      chapterId,
      title,
      order: (maxOrder._max.order ?? 0) + 1,
      questions: {
        create: {
          text: "Вопрос 1",
          options: {
            create: [
              { text: "Вариант А", isCorrect: true },
              { text: "Вариант Б", isCorrect: false },
            ],
          },
        },
      },
    },
  });
  revalidatePath(`/admin/chapters/${chapterId}`);
  redirect(`/admin/tests/${test.id}/edit`);
}

export async function deleteTestAction(formData: FormData) {
  await requireAdmin();
  const testId = String(formData.get("testId") ?? "");
  const chapterId = String(formData.get("chapterId") ?? "");
  await prisma.test.delete({ where: { id: testId } });
  revalidatePath(`/admin/chapters/${chapterId}`);
  revalidatePath(`/chapters/${chapterId}`);
}

export async function saveTestAction(
  testId: string,
  chapterId: string,
  payload: unknown
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = testPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ошибка валидации" };
  }
  const { title, description, passScore, questions } = parsed.data;

  await prisma.$transaction(async (tx) => {
    await tx.test.update({
      where: { id: testId },
      data: { title, description: description || null, passScore },
    });
    await tx.question.deleteMany({ where: { testId } });
    for (const [qi, q] of questions.entries()) {
      const base = {
        testId,
        type: q.type as PrismaQuestionType,
        text: q.text,
        order: qi,
      };
      if (q.type === "MATCHING") {
        await tx.question.create({
          data: { ...base, pairs: q.pairs ?? [] },
        });
      } else if (q.type === "TEXT") {
        await tx.question.create({
          data: { ...base, acceptedAnswers: q.acceptedAnswers ?? [] },
        });
      } else {
        await tx.question.create({
          data: {
            ...base,
            options: {
              create: q.options.map((o, oi) => ({
                text: o.text,
                // У ORDERING правильный порядок задаётся полем order варианта
                isCorrect: q.type === "ORDERING" ? false : o.isCorrect,
                order: oi,
              })),
            },
          },
        });
      }
    }
  });

  revalidatePath(`/admin/tests/${testId}/edit`);
  revalidatePath(`/admin/chapters/${chapterId}`);
  revalidatePath(`/chapters/${chapterId}`);
  revalidatePath(`/tests/${testId}`);
  return {};
}

// ---------- Student: take test ----------

type Pair = { left: string; right: string };

export type ReviewItem = {
  questionId: string;
  type: QuestionKind;
  text: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  correctOrder?: string[];
  chosenId?: string | null;
  chosenIds?: string[];
  chosenText?: string;
  pairs?: { left: string; right: string; chosen: string | null }[];
  acceptedAnswers?: string[];
  correct: boolean;
};

export type SubmitResult =
  | { error: string }
  | {
      attemptId: string;
      score: number;
      total: number;
      percent: number;
      passed: boolean;
      passScore: number;
      review: ReviewItem[];
    };

function normalizeText(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function submitTestAction(
  input: unknown
): Promise<SubmitResult> {
  const user = await requireUser().catch(() => null);
  if (!user) return { error: "Требуется авторизация" };

  const parsed = testAnswersSchema.safeParse(input);
  if (!parsed.success) return { error: "Некорректные данные" };
  const { testId, answers } = parsed.data;

  const test = await prisma.test.findUnique({
    where: { id: testId },
    include: {
      questions: {
        include: { options: { orderBy: { order: "asc" } } },
        orderBy: { order: "asc" },
      },
    },
  });
  if (!test) return { error: "Тест не найден" };

  let score = 0;
  const review: ReviewItem[] = test.questions.map((q) => {
    const raw = answers[q.id];
    const chosenIds = Array.isArray(raw) ? raw : null;
    const chosenId = typeof raw === "string" ? raw : null;

    let correct = false;
    const item: ReviewItem = {
      questionId: q.id,
      type: q.type,
      text: q.text,
      options: q.options.map((o) => ({
        id: o.id,
        text: o.text,
        isCorrect: o.isCorrect,
      })),
      correct: false,
    };

    switch (q.type) {
      case "SINGLE": {
        item.chosenId = chosenId;
        correct =
          !!chosenId && q.options.some((o) => o.id === chosenId && o.isCorrect);
        break;
      }
      case "MULTIPLE": {
        item.chosenIds = chosenIds ?? [];
        const correctIds = new Set(
          q.options.filter((o) => o.isCorrect).map((o) => o.id)
        );
        const chosen = new Set(item.chosenIds);
        correct =
          chosen.size === correctIds.size &&
          [...chosen].every((id) => correctIds.has(id));
        break;
      }
      case "ORDERING": {
        const correctOrder = q.options.map((o) => o.id);
        item.correctOrder = correctOrder;
        item.chosenIds = chosenIds ?? [];
        correct =
          item.chosenIds.length === correctOrder.length &&
          item.chosenIds.every((id, i) => id === correctOrder[i]);
        break;
      }
      case "MATCHING": {
        const pairs = (q.pairs as Pair[] | null) ?? [];
        const chosen = chosenIds ?? [];
        item.pairs = pairs.map((p, i) => ({
          left: p.left,
          right: p.right,
          chosen: chosen[i] ?? null,
        }));
        correct =
          pairs.length > 0 &&
          pairs.every((p, i) => chosen[i] === p.right);
        break;
      }
      case "TEXT": {
        const accepted = (q.acceptedAnswers as string[] | null) ?? [];
        item.acceptedAnswers = accepted;
        item.chosenText = chosenId ?? "";
        const val = normalizeText(item.chosenText);
        correct = !!val && accepted.some((a) => normalizeText(a) === val);
        break;
      }
    }

    item.correct = correct;
    if (correct) score += 1;
    return item;
  });

  const total = test.questions.length;
  const percent = total ? Math.round((score / total) * 1000) / 10 : 0;
  const passed = percent >= test.passScore;

  const attempt = await prisma.testAttempt.create({
    data: {
      testId,
      userId: user.id,
      score,
      total,
      percent,
      passed,
    },
  });

  revalidatePath(`/tests/${testId}`);
  revalidatePath("/my-results");

  return {
    attemptId: attempt.id,
    score,
    total,
    percent,
    passed,
    passScore: test.passScore,
    review,
  };
}

export async function getTestForStudent(testId: string) {
  const test = await prisma.test.findUnique({
    where: { id: testId },
    include: {
      questions: {
        orderBy: { order: "asc" },
        include: { options: { orderBy: { order: "asc" } } },
      },
      chapter: { select: { id: true, title: true } },
    },
  });
  if (!test) return null;
  // Не отдаём isCorrect / правильный порядок / acceptedAnswers на клиент
  return {
    id: test.id,
    title: test.title,
    description: test.description,
    passScore: test.passScore,
    chapter: test.chapter,
    questions: test.questions.map((q) => {
      const base = {
        id: q.id,
        text: q.text,
        type: q.type,
      };
      if (q.type === "MATCHING") {
        const pairs = (q.pairs as Pair[] | null) ?? [];
        const rights = [...new Set(pairs.map((p) => p.right))];
        return {
          ...base,
          pairs: pairs.map((p) => ({ left: p.left, options: rights })),
        };
      }
      if (q.type === "TEXT") {
        return base;
      }
      return {
        ...base,
        options: q.options.map((o) => ({ id: o.id, text: o.text })),
      };
    }),
  };
}

export async function getMyAttempts(userId?: string) {
  const uid = userId ?? (await getSessionUser())?.id;
  if (!uid) return [];
  return prisma.testAttempt.findMany({
    where: { userId: uid },
    include: { test: { select: { id: true, title: true } } },
    orderBy: { createdAt: "desc" },
  });
}
