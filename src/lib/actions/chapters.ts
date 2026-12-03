"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  chapterSchema,
  practiceBlockSchema,
  theoryBlockSchema,
} from "@/lib/validation";
import { sourcesFromText, stepsFromText } from "@/lib/content-utils";

export type ActionResult = { error?: string; id?: string } | null;

function parseSources(raw?: string) {
  return sourcesFromText(raw);
}

function parseSteps(raw: string) {
  return stepsFromText(raw);
}

// ---------- Chapters ----------

export async function createChapterAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = chapterSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    order: formData.get("order") ?? 0,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ошибка" };
  }
  const chapter = await prisma.chapter.create({ data: parsed.data });
  revalidatePath("/admin/chapters");
  revalidatePath("/");
  return { id: chapter.id };
}

export async function updateChapterAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = chapterSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    order: formData.get("order") ?? 0,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ошибка" };
  }
  await prisma.chapter.update({ where: { id }, data: parsed.data });
  revalidatePath(`/admin/chapters/${id}`);
  revalidatePath(`/chapters/${id}`);
  revalidatePath("/");
  return {};
}

export async function deleteChapterAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  await prisma.chapter.delete({ where: { id } });
  revalidatePath("/admin/chapters");
  revalidatePath("/");
  redirect("/admin/chapters");
}

// ---------- Theory blocks ----------

export async function saveTheoryBlockAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const blockId = String(formData.get("blockId") ?? "") || null;
  const parsed = theoryBlockSchema.safeParse({
    chapterId: formData.get("chapterId"),
    title: formData.get("title"),
    content: formData.get("content"),
    order: formData.get("order") ?? 0,
    sources: formData.get("sources") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ошибка" };
  }
  const { chapterId, sources, ...rest } = parsed.data;
  const data = { ...rest, chapterId, sources: parseSources(sources) };
  if (blockId) {
    await prisma.theoryBlock.update({ where: { id: blockId }, data });
  } else {
    await prisma.theoryBlock.create({ data });
  }
  revalidatePath(`/admin/chapters/${chapterId}`);
  revalidatePath(`/chapters/${chapterId}`);
  return {};
}

export async function deleteTheoryBlockAction(formData: FormData) {
  await requireAdmin();
  const blockId = String(formData.get("blockId") ?? "");
  const chapterId = String(formData.get("chapterId") ?? "");
  await prisma.theoryBlock.delete({ where: { id: blockId } });
  revalidatePath(`/admin/chapters/${chapterId}`);
  revalidatePath(`/chapters/${chapterId}`);
}

// ---------- Practice blocks ----------

export async function savePracticeBlockAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const blockId = String(formData.get("blockId") ?? "") || null;
  const parsed = practiceBlockSchema.safeParse({
    chapterId: formData.get("chapterId"),
    title: formData.get("title"),
    goal: formData.get("goal") ?? "",
    steps: formData.get("steps"),
    order: formData.get("order") ?? 0,
    sources: formData.get("sources") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ошибка" };
  }
  const { chapterId, steps, sources, ...rest } = parsed.data;
  const data = {
    ...rest,
    chapterId,
    steps: parseSteps(steps),
    sources: parseSources(sources),
    goal: rest.goal || null,
  };
  if (blockId) {
    await prisma.practiceBlock.update({ where: { id: blockId }, data });
  } else {
    await prisma.practiceBlock.create({ data });
  }
  revalidatePath(`/admin/chapters/${chapterId}`);
  revalidatePath(`/chapters/${chapterId}`);
  return {};
}

export async function deletePracticeBlockAction(formData: FormData) {
  await requireAdmin();
  const blockId = String(formData.get("blockId") ?? "");
  const chapterId = String(formData.get("chapterId") ?? "");
  await prisma.practiceBlock.delete({ where: { id: blockId } });
  revalidatePath(`/admin/chapters/${chapterId}`);
  revalidatePath(`/chapters/${chapterId}`);
}
