"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireUser, getSessionUser } from "@/lib/auth";
import { testPayloadSchema, testAnswersSchema } from "@/lib/validation";

export type ActionResult = { error?: string } | null;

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
      await tx.question.create({
        data: {
          testId,
          text: q.text,
          order: qi,
          options: {
            create: q.options.map((o, oi) => ({
              text: o.text,
              isCorrect: o.isCorrect,
              order: oi,
            })),
          },
        },
      });
    }
  });

  revalidatePath(`/admin/tests/${testId}/edit`);
  revalidatePath(`/admin/chapters/${chapterId}`);
  revalidatePath(`/chapters/${chapterId}`);
  revalidatePath(`/tests/${testId}`);
  return {};
}

// ---------- Student: take test ----------

export type SubmitResult =
  | { error: string }
  | {
      attemptId: string;
      score: number;
      total: number;
      percent: number;
      passed: boolean;
      passScore: number;
      review: {
        questionId: string;
        text: string;
        options: { id: string; text: string; isCorrect: boolean }[];
        chosenId: string | null;
        correct: boolean;
      }[];
    };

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
    include: { questions: { include: { options: true }, orderBy: { order: "asc" } } },
  });
  if (!test) return { error: "Тест не найден" };

  let score = 0;
  const review = test.questions.map((q) => {
    const chosenId = answers[q.id] ?? null;
    const chosen = q.options.find((o) => o.id === chosenId);
    const correctOption = q.options.find((o) => o.isCorrect);
    const correct = !!chosen && chosen.isCorrect;
    if (correct) score += 1;
    return {
      questionId: q.id,
      text: q.text,
      options: q.options.map((o) => ({
        id: o.id,
        text: o.text,
        isCorrect: o.isCorrect,
      })),
      chosenId,
      correct,
    };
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
  // Не отдаём isCorrect на клиент
  return {
    id: test.id,
    title: test.title,
    description: test.description,
    passScore: test.passScore,
    chapter: test.chapter,
    questions: test.questions.map((q) => ({
      id: q.id,
      text: q.text,
      options: q.options.map((o) => ({ id: o.id, text: o.text })),
    })),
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
