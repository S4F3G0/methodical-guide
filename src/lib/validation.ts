import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Имя минимум 2 символа").max(100),
  email: z.string().email("Некорректный email"),
  password: z.string().min(6, "Пароль минимум 6 символов").max(100),
});

export const loginSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z.string().min(1, "Введите пароль"),
});

export const chapterSchema = z.object({
  title: z.string().min(1, "Название обязательно").max(200),
  description: z.string().max(2000).optional().or(z.literal("")),
  order: z.coerce.number().int().min(0).default(0),
});

export const theoryBlockSchema = z.object({
  chapterId: z.string().min(1),
  title: z.string().min(1, "Название обязательно").max(300),
  content: z.string().min(1, "Содержимое обязательно"),
  order: z.coerce.number().int().min(0).default(0),
  sources: z.string().optional().default(""), // "Название | https://url" построчно
});

export const practiceBlockSchema = z.object({
  chapterId: z.string().min(1),
  title: z.string().min(1, "Название обязательно").max(300),
  goal: z.string().max(2000).optional().or(z.literal("")),
  steps: z.string().min(1, "Добавьте хотя бы один шаг"), // построчно
  order: z.coerce.number().int().min(0).default(0),
  sources: z.string().optional().default(""),
});

export const testMetaSchema = z.object({
  title: z.string().min(1, "Название обязательно").max(300),
  description: z.string().max(2000).optional().or(z.literal("")),
  passScore: z.coerce.number().int().min(0).max(100).default(60),
});

export const testPayloadSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().max(2000).optional().or(z.literal("")),
  passScore: z.coerce.number().int().min(0).max(100).default(60),
  questions: z
    .array(
      z.object({
        text: z.string().min(1, "Текст вопроса обязателен"),
        options: z
          .array(
            z.object({
              text: z.string().min(1, "Текст варианта обязателен"),
              isCorrect: z.boolean(),
            })
          )
          .min(2, "Минимум 2 варианта ответа"),
      })
    )
    .min(1, "Тест должен содержать хотя бы один вопрос"),
});

export const testAnswersSchema = z.object({
  testId: z.string().min(1),
  answers: z.record(z.string(), z.string()), // questionId -> optionId
});
