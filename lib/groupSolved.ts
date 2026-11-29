import { prisma } from "@/lib/prisma";
import { studentTaskStatus } from "@/lib/taskStatus";

/**
 * Сколько задач ученик решил полностью в конкретной группе. Считаем обычные решения
 * (в том числе с предварительной оценкой ИИ — они засчитываются сразу) и завершённые
 * олимпиады на время. Одна задача считается один раз, даже если она есть в обоих списках.
 */

export type SolvedRow = {
  studentId: number;
  taskId: number;
  maxScore: number;
  score: number;
};

/** Чистая часть: из строк «ученик, задача, балл, максимум» считает решённые полностью. */
export function countSolvedByStudent(rows: SolvedRow[]) {
  const solved = new Map<number, Set<number>>();
  for (const row of rows) {
    if (row.maxScore > 0 && row.score >= row.maxScore) {
      const tasks = solved.get(row.studentId) ?? new Set<number>();
      tasks.add(row.taskId);
      solved.set(row.studentId, tasks);
    }
  }
  return new Map([...solved].map(([studentId, tasks]) => [studentId, tasks.size]));
}

export async function groupSolvedCounts(groupId: number, studentIds: number[]) {
  if (studentIds.length === 0) {
    return new Map<number, number>();
  }

  const [submissions, trainingAnswers] = await Promise.all([
    prisma.submission.findMany({
      where: { studentId: { in: studentIds }, task: { groupId } },
      select: {
        studentId: true,
        taskId: true,
        status: true,
        review: { select: { score: true, aiScored: true } },
        task: { select: { maxScore: true } },
      },
    }),
    prisma.trainingAnswer.findMany({
      where: {
        attempt: { studentId: { in: studentIds }, finishedAt: { not: null } },
        task: { groupId },
      },
      select: {
        taskId: true,
        score: true,
        attempt: { select: { studentId: true } },
        task: { select: { maxScore: true } },
      },
    }),
  ]);

  const rows: SolvedRow[] = [];
  for (const submission of submissions) {
    // Тот же критерий «решено», что и на странице занятия.
    if (
      studentTaskStatus(submission, submission.task.maxScore) === "solved" &&
      submission.review
    ) {
      rows.push({
        studentId: submission.studentId,
        taskId: submission.taskId,
        maxScore: submission.task.maxScore,
        score: submission.review.score,
      });
    }
  }
  for (const answer of trainingAnswers) {
    rows.push({
      studentId: answer.attempt.studentId,
      taskId: answer.taskId,
      maxScore: answer.task.maxScore,
      score: answer.score,
    });
  }

  return countSolvedByStudent(rows);
}
