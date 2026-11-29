import { prisma } from "@/lib/prisma";
import { getLocale } from "@/lib/i18n";
import { aiGradingEnabled, isAiGradable, tryAiGrade } from "./service";

const CONCURRENCY = 3;

/**
 * ИИ-оценка текстовых ответов завершённой олимпиады на время. Вызывается один раз сразу
 * после завершения попытки. Балл ставится предварительно: isCorrect остаётся null, поэтому
 * ответ по-прежнему числится «на проверке» у учителя, а ученик видит балл с пометкой ИИ.
 * Сбой ИИ не страшен: такой ответ просто ждёт учителя.
 */
export async function aiGradeAttempt(attemptId: number): Promise<void> {
  if (!aiGradingEnabled()) {
    return;
  }

  const attempt = await prisma.trainingAttempt.findUnique({
    where: { id: attemptId },
    include: {
      answers: { include: { task: true } },
      set: { select: { group: { select: { teacherId: true } } } },
    },
  });

  if (!attempt?.finishedAt) {
    return;
  }

  const targets = attempt.answers.filter(
    (answer) =>
      answer.isCorrect === null &&
      !answer.aiScored &&
      isAiGradable(answer.task.type) &&
      answer.answer.trim() !== "",
  );
  if (targets.length === 0) {
    return;
  }

  const language = await getLocale();
  const teacherId = attempt.set.group.teacherId;

  for (let start = 0; start < targets.length; start += CONCURRENCY) {
    await Promise.all(
      targets.slice(start, start + CONCURRENCY).map(async (answer) => {
        const grade = await tryAiGrade({
          teacherId,
          task: {
            description: answer.task.description,
            correctAnswer: answer.task.correctAnswer,
            maxScore: answer.task.maxScore,
            type: answer.task.type,
          },
          answer: answer.answer,
          language,
        });

        if (grade) {
          await prisma.trainingAnswer.update({
            where: { id: answer.id },
            data: {
              score: grade.score,
              aiScored: true,
              aiNoReference: grade.noReference,
            },
          });
        }
      }),
    );
  }
}
