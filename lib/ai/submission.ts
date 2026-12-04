import { prisma } from "@/lib/prisma";
import { isSameAnswer } from "./grading";
import { isAiGradable, tryAiGrade } from "./service";

/**
 * Фоновая ИИ-оценка решения. Ответ ученика уже сохранён и не ждёт модель: запрос к ИИ идёт
 * после ответа сервера (next/server after), а ученик может спокойно перейти к следующей задаче.
 * Оценка записывается, только если за это время ничего не изменилось.
 */

/**
 * Можно ли записывать оценку ИИ. Нельзя, если ученик за время ожидания отправил другой ответ
 * (оценка относилась бы к старому тексту) или оценку уже поставил учитель либо автопроверка.
 */
export function canApplyAiGrade(
  before: { answer: string },
  now: { answer: string; hasReview: boolean } | null,
) {
  return now !== null && !now.hasReview && isSameAnswer(before.answer, now.answer);
}

export async function aiGradeSubmission(submissionId: number): Promise<void> {
  try {
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        review: { select: { id: true } },
        task: { include: { group: { select: { teacherId: true } } } },
      },
    });
    if (!submission || submission.review || !isAiGradable(submission.task)) {
      return;
    }

    const grade = await tryAiGrade({
      teacherId: submission.task.group.teacherId,
      task: {
        description: submission.task.description,
        correctAnswer: submission.task.correctAnswer,
        maxScore: submission.task.maxScore,
        type: submission.task.type,
        options: submission.task.options,
      },
      answer: submission.answer,
    });
    if (!grade) {
      return;
    }

    const now = await prisma.submission.findUnique({
      where: { id: submissionId },
      select: { answer: true, review: { select: { id: true } } },
    });
    if (
      !canApplyAiGrade(
        { answer: submission.answer },
        now && { answer: now.answer, hasReview: Boolean(now.review) },
      )
    ) {
      return;
    }

    await prisma.review.create({
      data: {
        submissionId,
        score: grade.score,
        feedback: grade.feedback,
        feedbackKk: grade.feedbackKk,
        aiScored: true,
        aiNoReference: grade.noReference,
      },
    });
  } catch (error) {
    // Оценку поставили одновременно (уникальный submissionId) — это не ошибка.
    if ((error as { code?: string }).code === "P2002") return;
    console.error("Фоновая ИИ-оценка не записана:", error);
  }
}
