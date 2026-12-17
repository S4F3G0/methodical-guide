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

const questionOptionSchema = z.object({
  text: z.string().min(1, "Текст варианта обязателен"),
  isCorrect: z.boolean(),
});

const questionPairSchema = z.object({
  left: z.string().min(1, "Левая часть обязательна"),
  right: z.string().min(1, "Правая часть обязательна"),
});

export const testPayloadSchema = z
  .object({
    title: z.string().min(1).max(300),
    description: z.string().max(2000).optional().or(z.literal("")),
    passScore: z.coerce.number().int().min(0).max(100).default(60),
    questions: z
      .array(
        z
          .object({
            type: z
              .enum(["SINGLE", "MULTIPLE", "MATCHING", "ORDERING", "TEXT"])
              .default("SINGLE"),
            text: z.string().min(1, "Текст вопроса обязателен"),
            options: z.array(questionOptionSchema).default([]),
            pairs: z.array(questionPairSchema).optional(),
            acceptedAnswers: z.array(z.string().min(1)).optional(),
          })
          .superRefine((q, ctx) => {
            const needsOptions = ["SINGLE", "MULTIPLE", "ORDERING"].includes(q.type);
            if (needsOptions && q.options.length < 2) {
              ctx.addIssue({
                code: "custom",
                message: "Минимум 2 варианта ответа",
                path: ["options"],
              });
            }
            if (q.type === "SINGLE") {
              const correct = q.options.filter((o) => o.isCorrect).length;
              if (correct !== 1) {
                ctx.addIssue({
                  code: "custom",
                  message: "Отметьте ровно один правильный ответ",
                  path: ["options"],
                });
              }
            }
            if (q.type === "MULTIPLE") {
              const correct = q.options.filter((o) => o.isCorrect).length;
              if (correct < 1) {
                ctx.addIssue({
                  code: "custom",
                  message: "Отметьте хотя бы один правильный ответ",
                  path: ["options"],
                });
              }
            }
            if (q.type === "MATCHING") {
              const pairs = q.pairs ?? [];
              if (pairs.length < 2) {
                ctx.addIssue({
                  code: "custom",
                  message: "Добавьте хотя бы 2 пары соответствия",
                  path: ["pairs"],
                });
              }
              const lefts = new Set(pairs.map((p) => p.left));
              const rights = new Set(pairs.map((p) => p.right));
              if (lefts.size !== pairs.length || rights.size !== pairs.length) {
                ctx.addIssue({
                  code: "custom",
                  message: "Левые и правые части не должны повторяться",
                  path: ["pairs"],
                });
              }
            }
            if (q.type === "TEXT" && !(q.acceptedAnswers ?? []).length) {
              ctx.addIssue({
                code: "custom",
                message: "Укажите хотя бы один допустимый ответ",
                path: ["acceptedAnswers"],
              });
            }
          })
      )
      .min(1, "Тест должен содержать хотя бы один вопрос"),
  });

export const testAnswersSchema = z.object({
  testId: z.string().min(1),
  answers: z.record(
    z.string(),
    z.union([z.string(), z.array(z.string())])
  ), // questionId -> optionId | optionId[] | rightValues[] | text
});
